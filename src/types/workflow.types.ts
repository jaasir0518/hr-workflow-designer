// Workflow type definitions
export type NodeType = "start" | "task" | "approval" | "automation" | "end";

export interface BaseNodeData {
  label: string;
  type: NodeType;
}

export interface StartNodeData extends BaseNodeData {
  type: "start";
  title: string;
  metadata?: Record<string, string>;
}

export interface TaskNodeData extends BaseNodeData {
  type: "task";
  title: string;
  description?: string;
  assignee?: string;
  dueDate?: string;
  customFields?: Record<string, string>;
}

export interface ApprovalNodeData extends BaseNodeData {
  type: "approval";
  title: string;
  approverRole: string;
  autoApproveThreshold?: number;
}

export interface AutomationNodeData extends BaseNodeData {
  type: "automation";
  title: string;
  actionId?: string;
  parameters?: Record<string, string>;
}

export interface EndNodeData extends BaseNodeData {
  type: "end";
  endMessage: string;
  showSummary?: boolean;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomationNodeData
  | EndNodeData;

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export interface SimulationStep {
  nodeId: string;
  nodeType: NodeType;
  title: string;
  status: "pending" | "completed" | "failed";
  timestamp: string;
}

export interface ValidationError {
  type: "error" | "warning";
  message: string;
  nodeId?: string;
}
