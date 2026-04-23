import { useCallback, useMemo, useState } from "react";
import ReactFlow, { Background, Controls, MiniMap, type ReactFlowInstance, type Node } from "reactflow";
import "reactflow/dist/style.css";
import { CustomNode } from "../Nodes/CustomNode";
import { useWorkflowStore } from "../../hooks/useWorkflowStore";
import type { NodeType, WorkflowNodeData } from "../../types/workflow.types";
import { createWorkflowNode } from "../../utils/nodeFactory";

export const WorkflowCanvas = () => {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    selectNode,
    addNode,
  } = useWorkflowStore();
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);

  const nodeTypes = useMemo(() => ({ custom: CustomNode }), []);

  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node<WorkflowNodeData>) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const handlePaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData("application/reactflow") as NodeType;

      if (!type || !reactFlowInstance) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      addNode(createWorkflowNode(type, position));
    },
    [addNode, reactFlowInstance]
  );

  return (
    <div className="canvas-shell relative min-h-[380px] flex-1 overflow-hidden bg-slate-50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        onInit={setReactFlowInstance}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        nodeTypes={nodeTypes}
        fitView
        defaultEdgeOptions={{
          type: "smoothstep",
          animated: false,
          style: {
            stroke: "#64748b",
            strokeWidth: 2.25,
          },
        }}
      >
        <Background color="#cbd5e1" gap={24} size={1.2} />
        <Controls className="flow-controls" />
        <MiniMap
          className="flow-minimap"
          nodeColor={(node) => {
            const colors: Record<string, string> = {
              start: "#14b8a6",
              task: "#0ea5e9",
              approval: "#8b5cf6",
              automation: "#f59e0b",
              end: "#f43f5e",
            };
            return colors[node.data.type] || "#64748b";
          }}
          maskColor="rgba(248, 250, 252, 0.78)"
        />
      </ReactFlow>

      {nodes.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
          <div className="empty-state">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h4v4H7zM13 7h4v4h-4zM7 13h4v4H7zM13 13h4v4h-4z" />
              </svg>
            </div>
            <h3 className="mt-4 text-xl font-semibold tracking-tight text-slate-950">
              Start with a node
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Add a start node from the palette, then connect tasks, approvals,
              automations, and outcomes into a complete HR process.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
