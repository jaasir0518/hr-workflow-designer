import type { AutomationAction, SimulationStep, WorkflowNodeData } from "../types/workflow.types";
import type { Edge, Node } from "reactflow";
import { getExecutionOrder } from "../utils/validation";

const AUTOMATION_CATALOG_STORAGE_KEY = "hr-workflow-designer.automations.v1";

const defaultAutomations: AutomationAction[] = [
  { id: "send_email", label: "Send Email", params: ["to", "subject"] },
  { id: "generate_doc", label: "Generate Document", params: ["template", "recipient"] },
  { id: "notify_slack", label: "Notify Slack", params: ["channel", "message"] },
  { id: "create_ticket", label: "Create Ticket", params: ["priority", "assignee"] },
];

export const getAutomations = async (): Promise<AutomationAction[]> => {
  if (apiBaseUrl) {
    return request<AutomationAction[]>("/automations");
  }

  const storedAutomations = readStoredAutomations();
  if (storedAutomations.length > 0) {
    return storedAutomations;
  }

  writeStoredAutomations(defaultAutomations);
  return defaultAutomations;
};

export const simulateWorkflow = async (
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[]
): Promise<SimulationStep[]> => {
  if (apiBaseUrl) {
    return request<SimulationStep[]>("/simulate", {
      method: "POST",
      body: JSON.stringify({ nodes, edges }),
    });
  }

  const automations = await getAutomations();
  const orderedNodes = getExecutionOrder(nodes, edges);

  return orderedNodes.map((node, index) => ({
    nodeId: node.id,
    nodeType: node.data.type,
    title: getSimulationTitle(node, index),
    status: getSimulationStatus(node, automations),
    timestamp: new Date(Date.now() + index * 1000).toISOString(),
  }));
};

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "");

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });

  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}: ${response.statusText}`);
  }

  return response.json() as Promise<T>;
};

const getSimulationTitle = (node: Node<WorkflowNodeData>, index: number) => {
  if (node.data.type === "end") return node.data.endMessage || `Step ${index + 1}`;
  return node.data.title || node.data.label || `Step ${index + 1}`;
};

const getSimulationStatus = (
  node: Node<WorkflowNodeData>,
  automations: AutomationAction[],
): SimulationStep["status"] => {
  const data = node.data;
  if (data.type !== "automation") {
    return "completed";
  }

  const action = automations.find((item) => item.id === data.actionId);
  if (!action) {
    return "failed";
  }

  const hasMissingParameter = action.params.some(
    (param) => !data.parameters?.[param]?.trim(),
  );

  return hasMissingParameter ? "failed" : "completed";
};

const readStoredAutomations = (): AutomationAction[] => {
  try {
    const storedValue = window.localStorage.getItem(AUTOMATION_CATALOG_STORAGE_KEY);
    if (!storedValue) return [];

    const parsedValue: unknown = JSON.parse(storedValue);
    if (!Array.isArray(parsedValue)) return [];

    return parsedValue.filter(isAutomationAction);
  } catch {
    return [];
  }
};

const writeStoredAutomations = (automations: AutomationAction[]) => {
  try {
    window.localStorage.setItem(
      AUTOMATION_CATALOG_STORAGE_KEY,
      JSON.stringify(automations),
    );
  } catch {
    // Storage can be unavailable in private or restricted browser contexts.
  }
};

const isAutomationAction = (value: unknown): value is AutomationAction => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const action = value as Record<string, unknown>;
  return (
    typeof action.id === "string" &&
    typeof action.label === "string" &&
    Array.isArray(action.params) &&
    action.params.every((param) => typeof param === "string")
  );
};
