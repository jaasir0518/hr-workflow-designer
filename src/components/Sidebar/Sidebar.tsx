import type { ReactNode } from "react";
import type { NodeType } from "../../types/workflow.types";

interface SidebarProps {
  onAddNode: (type: NodeType) => void;
}

const nodeTypes: {
  type: NodeType;
  label: string;
  description: string;
  accent: string;
  icon: ReactNode;
}[] = [
  {
    type: "start",
    label: "Start",
    description: "Entry point for a process",
    accent: "bg-teal-500",
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m9 6 8 6-8 6V6z" />
    ),
  },
  {
    type: "task",
    label: "Task",
    description: "Manual work assigned to a person",
    accent: "bg-sky-500",
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h8M8 12h8M8 17h5M5 4h14v16H5z" />
    ),
  },
  {
    type: "approval",
    label: "Approval",
    description: "Decision point for a role",
    accent: "bg-violet-500",
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m5 13 4 4L19 7" />
    ),
  },
  {
    type: "automation",
    label: "Automation",
    description: "System action or integration",
    accent: "bg-amber-500",
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v3m0 12v3M4.9 4.9 7 7m10 10 2.1 2.1M3 12h3m12 0h3M4.9 19.1 7 17m10-10 2.1-2.1M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0z" />
    ),
  },
  {
    type: "end",
    label: "End",
    description: "Terminal outcome for the workflow",
    accent: "bg-rose-500",
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h10v10H7z" />
    ),
  },
];

export const Sidebar = ({ onAddNode }: SidebarProps) => {
  return (
    <aside className="panel-left flex w-full shrink-0 flex-col border-b border-slate-200 bg-white lg:w-80 lg:border-b-0 lg:border-r">
      <div className="border-b border-slate-200 px-4 py-4 md:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h10" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-900">
              Node Palette
            </h2>
            <p className="text-xs text-slate-500">Click or drag nodes onto the canvas.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-2 overflow-y-auto p-3 sm:grid-cols-2 lg:block lg:space-y-2 lg:p-4">
        {nodeTypes.map(({ type, label, description, accent, icon }) => (
          <button
            key={type}
            onClick={() => onAddNode(type)}
            draggable
            onDragStart={(event) => {
              event.dataTransfer.setData("application/reactflow", type);
              event.dataTransfer.effectAllowed = "move";
            }}
            className="node-palette-item group"
            title={`Drag or click to add ${label} node`}
            type="button"
          >
            <span className={`h-10 w-1.5 rounded-full ${accent}`} />
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition group-hover:border-slate-300 group-hover:bg-white">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {icon}
              </svg>
            </span>
            <span className="min-w-0 flex-1 text-left">
              <span className="block text-sm font-semibold text-slate-950">{label}</span>
              <span className="block truncate text-xs text-slate-500">{description}</span>
            </span>
            <svg className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v14m7-7H5" />
            </svg>
          </button>
        ))}
      </div>

      <div className="mt-auto border-t border-slate-200 bg-slate-50 px-4 py-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm font-semibold text-slate-900">Workflow checklist</p>
          <ol className="mt-3 space-y-2 text-sm text-slate-600">
            <li className="flex gap-2">
              <span className="check-step">1</span>
              Add the process stages.
            </li>
            <li className="flex gap-2">
              <span className="check-step">2</span>
              Connect each stage in sequence.
            </li>
            <li className="flex gap-2">
              <span className="check-step">3</span>
              Select a node to configure details.
            </li>
          </ol>
        </div>
      </div>
    </aside>
  );
};
