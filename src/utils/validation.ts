import type { Edge, Node } from "reactflow";
import type { ValidationError, WorkflowNodeData } from "../types/workflow.types";

export const validateWorkflow = (
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (nodes.length === 0) {
    return [{ type: "error", message: "Workflow must have at least one node" }];
  }

  const startNodes = nodes.filter((node) => node.data.type === "start");
  const endNodes = nodes.filter((node) => node.data.type === "end");

  if (startNodes.length === 0) {
    errors.push({ type: "error", message: "Workflow must have a Start node" });
  }

  if (startNodes.length > 1) {
    errors.push({ type: "error", message: "Workflow must have exactly one Start node" });
  }

  if (endNodes.length === 0) {
    errors.push({ type: "error", message: "Workflow must have an End node" });
  }

  if (endNodes.length > 1) {
    errors.push({ type: "warning", message: "Multiple End nodes detected" });
  }

  nodes.forEach((node) => {
    const incoming = edges.filter((edge) => edge.target === node.id);
    const outgoing = edges.filter((edge) => edge.source === node.id);

    if (node.data.type === "start" && incoming.length > 0) {
      errors.push({
        type: "error",
        message: "Start node must be the first step and cannot have incoming connections",
        nodeId: node.id,
      });
    }

    if (node.data.type === "start" && outgoing.length === 0) {
      errors.push({ type: "error", message: "Start node must connect to the next step", nodeId: node.id });
    }

    if (node.data.type === "end" && outgoing.length > 0) {
      errors.push({
        type: "error",
        message: "End node must be the final step and cannot have outgoing connections",
        nodeId: node.id,
      });
    }

    if (node.data.type === "end" && incoming.length === 0) {
      errors.push({ type: "error", message: "End node must be reachable from a prior step", nodeId: node.id });
    }

    if (node.data.type !== "start" && node.data.type !== "end" && (incoming.length === 0 || outgoing.length === 0)) {
      errors.push({
        type: "error",
        message: `Node "${getNodeTitle(node)}" must have both incoming and outgoing connections`,
        nodeId: node.id,
      });
    }

    if (node.data.type === "task" && node.data.title.trim() === "") {
      errors.push({ type: "error", message: "Task node title is required", nodeId: node.id });
    }

    if (node.data.type === "automation" && !node.data.actionId) {
      errors.push({ type: "warning", message: "Automation node has no action configured", nodeId: node.id });
    }
  });

  if (hasCycle(nodes, edges)) {
    errors.push({ type: "error", message: "Workflow contains a cycle" });
  }

  if (startNodes.length === 1) {
    const reachableIds = getReachableIds(startNodes[0].id, edges);
    nodes.forEach((node) => {
      if (node.data.type !== "start" && !reachableIds.has(node.id)) {
        errors.push({
          type: "error",
          message: `Node "${getNodeTitle(node)}" is not reachable from Start`,
          nodeId: node.id,
        });
      }
    });

    if (endNodes.length > 0 && !endNodes.some((node) => reachableIds.has(node.id))) {
      errors.push({ type: "error", message: "No End node is reachable from Start" });
    }
  }

  return errors;
};

export const getExecutionOrder = (
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): Node<WorkflowNodeData>[] => {
  const startNode = nodes.find((node) => node.data.type === "start");
  if (!startNode) return nodes;

  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const ordered: Node<WorkflowNodeData>[] = [];
  const visited = new Set<string>();
  const queue = [startNode.id];

  while (queue.length > 0) {
    const nodeId = queue.shift();
    if (!nodeId || visited.has(nodeId)) continue;

    const node = nodeById.get(nodeId);
    if (!node) continue;

    visited.add(nodeId);
    ordered.push(node);

    edges
      .filter((edge) => edge.source === nodeId)
      .map((edge) => edge.target)
      .forEach((targetId) => queue.push(targetId));
  }

  return ordered;
};

const getNodeTitle = (node: Node<WorkflowNodeData>) => {
  switch (node.data.type) {
    case "end":
      return node.data.endMessage || node.data.label;
    case "start":
    case "task":
    case "approval":
    case "automation":
      return node.data.title || node.data.label;
  }
};

const getReachableIds = (startId: string, edges: Edge[]) => {
  const reachable = new Set<string>();
  const queue = [startId];

  while (queue.length > 0) {
    const nodeId = queue.shift();
    if (!nodeId || reachable.has(nodeId)) continue;

    reachable.add(nodeId);
    edges
      .filter((edge) => edge.source === nodeId)
      .forEach((edge) => queue.push(edge.target));
  }

  return reachable;
};

const hasCycle = (nodes: Node<WorkflowNodeData>[], edges: Edge[]): boolean => {
  const graph = new Map<string, string[]>();
  nodes.forEach((node) => graph.set(node.id, []));
  edges.forEach((edge) => {
    graph.get(edge.source)?.push(edge.target);
  });

  const visited = new Set<string>();
  const visiting = new Set<string>();

  const dfs = (nodeId: string): boolean => {
    if (visiting.has(nodeId)) return true;
    if (visited.has(nodeId)) return false;

    visiting.add(nodeId);

    for (const neighbor of graph.get(nodeId) ?? []) {
      if (dfs(neighbor)) return true;
    }

    visiting.delete(nodeId);
    visited.add(nodeId);
    return false;
  };

  return nodes.some((node) => dfs(node.id));
};
