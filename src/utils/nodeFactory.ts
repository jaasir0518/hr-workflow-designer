import type { Node } from "reactflow";
import type { NodeType, WorkflowNodeData } from "../types/workflow.types";

const labels: Record<NodeType, string> = {
  start: "Start",
  task: "Task",
  approval: "Approval",
  automation: "Automated Step",
  end: "End",
};

export const createWorkflowNodeData = (type: NodeType): WorkflowNodeData => {
  switch (type) {
    case "start":
      return {
        type,
        label: labels[type],
        title: "Start Workflow",
        metadata: {},
      };
    case "task":
      return {
        type,
        label: labels[type],
        title: "Collect Documents",
        description: "",
        assignee: "",
        dueDate: "",
        customFields: {},
      };
    case "approval":
      return {
        type,
        label: labels[type],
        title: "Manager Approval",
        approverRole: "Manager",
        autoApproveThreshold: 0,
      };
    case "automation":
      return {
        type,
        label: labels[type],
        title: "Automated Step",
        actionId: "",
        parameters: {},
      };
    case "end":
      return {
        type,
        label: labels[type],
        endMessage: "Workflow Complete",
        showSummary: true,
      };
  }
};

export const createWorkflowNode = (
  type: NodeType,
  position: { x: number; y: number },
): Node<WorkflowNodeData> => ({
  id: `${type}-${crypto.randomUUID()}`,
  type: "custom",
  position,
  data: createWorkflowNodeData(type),
});
