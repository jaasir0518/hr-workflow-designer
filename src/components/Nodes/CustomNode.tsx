import { memo, type ReactNode } from "react";
import { Handle, Position } from "reactflow";
import type { NodeProps } from "reactflow";
import type { WorkflowNodeData } from "../../types/workflow.types";

const nodeStyles: Record<string, { accent: string; tone: string; badge: string }> = {
  start: { accent: "bg-teal-500", tone: "border-teal-200", badge: "bg-teal-50 text-teal-700" },
  task: { accent: "bg-sky-500", tone: "border-sky-200", badge: "bg-sky-50 text-sky-700" },
  approval: { accent: "bg-violet-500", tone: "border-violet-200", badge: "bg-violet-50 text-violet-700" },
  automation: { accent: "bg-amber-500", tone: "border-amber-200", badge: "bg-amber-50 text-amber-700" },
  end: { accent: "bg-rose-500", tone: "border-rose-200", badge: "bg-rose-50 text-rose-700" },
};

const nodeIcons: Record<string, ReactNode> = {
  start: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m9 6 8 6-8 6V6z" />,
  task: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h8M8 12h8M8 17h5M5 4h14v16H5z" />,
  approval: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m5 13 4 4L19 7" />,
  automation: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v3m0 12v3M4.9 4.9 7 7m10 10 2.1 2.1M3 12h3m12 0h3M4.9 19.1 7 17m10-10 2.1-2.1M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0z" />,
  end: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h10v10H7z" />,
};

export const CustomNode = memo(({ data, selected }: NodeProps<WorkflowNodeData>) => {
  const style = nodeStyles[data.type] || { accent: "bg-slate-500", tone: "border-slate-200", badge: "bg-slate-100 text-slate-700" };
  const icon = nodeIcons[data.type] || <circle cx="12" cy="12" r="4" strokeWidth={2} />;

  const getNodeDetails = () => {
    switch (data.type) {
      case "task":
        return {
          title: data.title || "Untitled Task",
          subtitle: data.assignee ? data.assignee : "No assignee",
          extra: data.dueDate ? `Due ${new Date(data.dueDate).toLocaleDateString()}` : null,
        };
      case "approval":
        return {
          title: data.title || "Approval Required",
          subtitle: data.approverRole ? data.approverRole : "No approver role",
          extra: null,
        };
      case "automation":
        return {
          title: data.title || "Automation",
          subtitle: data.actionId ? "Action configured" : "No action selected",
          extra: null,
        };
      case "start":
        return {
          title: data.title || "Start Workflow",
          subtitle: "Workflow entry",
          extra: null,
        };
      case "end":
        return {
          title: data.endMessage || "Workflow Complete",
          subtitle: data.showSummary ? "Summary enabled" : "Summary hidden",
          extra: null,
        };
      default:
        return { title: "Workflow Step", subtitle: null, extra: null };
    }
  };

  const details = getNodeDetails();

  return (
    <div
      className={`workflow-node ${style.tone} ${selected ? "workflow-node-selected" : ""}`}
    >
      <span className={`absolute inset-y-3 left-0 w-1 rounded-r-full ${style.accent}`} />

      {data.type !== "start" && (
        <Handle type="target" position={Position.Top} className="node-handle" />
      )}

      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {icon}
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${style.badge}`}>
              {data.type}
            </span>
            {selected && <span className="h-2 w-2 rounded-full bg-slate-950" />}
          </div>
          <div className="mt-2 line-clamp-2 text-sm font-semibold leading-5 text-slate-950">
            {details.title}
          </div>
          {details.subtitle && (
            <div className="mt-2 truncate text-xs text-slate-500">{details.subtitle}</div>
          )}
          {details.extra && (
            <div className="mt-1 truncate text-xs font-medium text-slate-600">{details.extra}</div>
          )}
        </div>
      </div>

      {data.type !== "end" && (
        <Handle type="source" position={Position.Bottom} className="node-handle" />
      )}
    </div>
  );
});

CustomNode.displayName = "CustomNode";
