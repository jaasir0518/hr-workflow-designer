import { create } from "zustand";
import { addEdge, applyNodeChanges, applyEdgeChanges } from "reactflow";
import type { Node, Edge, Connection, NodeChange, EdgeChange } from "reactflow";
import type { WorkflowNodeData, AutomationAction } from "../types/workflow.types";

const WORKFLOW_STORAGE_KEY = "hr-workflow-designer.workflow.v1";

interface WorkflowStore {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
  selectedNode: Node<WorkflowNodeData> | null;
  automations: AutomationAction[];
  
  setNodes: (nodes: Node<WorkflowNodeData>[]) => void;
  setEdges: (edges: Edge[]) => void;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (node: Node<WorkflowNodeData>) => void;
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void;
  selectNode: (nodeId: string | null) => void;
  deleteNode: (nodeId: string) => void;
  setAutomations: (automations: AutomationAction[]) => void;
}

interface StoredWorkflow {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
}

const readStoredWorkflow = (): StoredWorkflow => {
  try {
    const storedValue = window.localStorage.getItem(WORKFLOW_STORAGE_KEY);
    if (!storedValue) return { nodes: [], edges: [] };

    const parsedValue: unknown = JSON.parse(storedValue);
    if (!isStoredWorkflow(parsedValue)) return { nodes: [], edges: [] };

    return parsedValue;
  } catch {
    return { nodes: [], edges: [] };
  }
};

const writeStoredWorkflow = (
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
) => {
  try {
    window.localStorage.setItem(WORKFLOW_STORAGE_KEY, JSON.stringify({ nodes, edges }));
  } catch {
    // Storage can be unavailable in private or restricted browser contexts.
  }
};

const isStoredWorkflow = (value: unknown): value is StoredWorkflow => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const workflow = value as Record<string, unknown>;
  return Array.isArray(workflow.nodes) && Array.isArray(workflow.edges);
};

const storedWorkflow = readStoredWorkflow();

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  nodes: storedWorkflow.nodes,
  edges: storedWorkflow.edges,
  selectedNode: null,
  automations: [],

  setNodes: (nodes) => {
    writeStoredWorkflow(nodes, get().edges);
    set({ nodes });
  },
  setEdges: (edges) => {
    writeStoredWorkflow(get().nodes, edges);
    set({ edges });
  },

  onNodesChange: (changes) => {
    const nodes = applyNodeChanges(changes, get().nodes);
    writeStoredWorkflow(nodes, get().edges);
    set({
      nodes,
    });
  },

  onEdgesChange: (changes) => {
    const edges = applyEdgeChanges(changes, get().edges);
    writeStoredWorkflow(get().nodes, edges);
    set({
      edges,
    });
  },

  onConnect: (connection) => {
    const edges = addEdge(connection, get().edges);
    writeStoredWorkflow(get().nodes, edges);
    set({
      edges,
    });
  },

  addNode: (node) => {
    const nodes = [...get().nodes, node];
    writeStoredWorkflow(nodes, get().edges);
    set({
      nodes,
    });
  },

  updateNodeData: (nodeId, data) => {
    const nodes = get().nodes.map((node) =>
      node.id === nodeId
        ? { ...node, data: { ...node.data, ...data } as WorkflowNodeData }
        : node
    );
    const selectedNode = get().selectedNode?.id === nodeId
      ? nodes.find((node) => node.id === nodeId) ?? null
      : get().selectedNode;

    writeStoredWorkflow(nodes, get().edges);
    set({ nodes, selectedNode });
  },

  selectNode: (nodeId) => {
    const node = nodeId ? get().nodes.find((n) => n.id === nodeId) : null;
    set({ selectedNode: node || null });
  },

  deleteNode: (nodeId) => {
    const nodes = get().nodes.filter((n) => n.id !== nodeId);
    const edges = get().edges.filter((e) => e.source !== nodeId && e.target !== nodeId);

    writeStoredWorkflow(nodes, edges);
    set({
      nodes,
      edges,
      selectedNode: get().selectedNode?.id === nodeId ? null : get().selectedNode,
    });
  },

  setAutomations: (automations) => set({ automations }),
}));
