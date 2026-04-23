import { useState } from "react";
import type { Node, Edge } from "reactflow";
import { simulateWorkflow } from "../../services/api";
import { validateWorkflow } from "../../utils/validation";
import type { SimulationStep, ValidationError } from "../../types/workflow.types";

interface SimulationPanelProps {
  nodes: Node[];
  edges: Edge[];
}

export const SimulationPanel = ({ nodes, edges }: SimulationPanelProps) => {
  const [isSimulating, setIsSimulating] = useState(false);
  const [steps, setSteps] = useState<SimulationStep[]>([]);
  const [errors, setErrors] = useState<ValidationError[]>([]);

  const handleSimulate = async () => {
    const validationErrors = validateWorkflow(nodes, edges);
    setErrors(validationErrors);

    const hasErrors = validationErrors.some((e) => e.type === "error");
    if (hasErrors) {
      return;
    }

    setIsSimulating(true);
    try {
      const result = await simulateWorkflow(nodes, edges);
      setSteps(result);
    } catch (error) {
      console.error("Simulation failed:", error);
    } finally {
      setIsSimulating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-emerald-50 text-emerald-700 ring-emerald-200";
      case "failed": return "bg-rose-50 text-rose-700 ring-rose-200";
      default: return "bg-sky-50 text-sky-700 ring-sky-200";
    }
  };

  return (
    <div className="simulation-panel flex h-72 shrink-0 flex-col border-t border-slate-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950 text-white">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m10 8 6 4-6 4V8z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5h16v14H4z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-900">
              Simulation
            </h3>
            <p className="text-xs text-slate-500">Validate and test workflow execution.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSteps([]);
              setErrors([]);
            }}
            className="btn-secondary"
            disabled={steps.length === 0 && errors.length === 0}
            type="button"
          >
            Clear
          </button>
          <button
            onClick={handleSimulate}
            disabled={isSimulating || nodes.length === 0}
            className="btn-primary"
            type="button"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m9 7 8 5-8 5V7z" />
            </svg>
            {isSimulating ? "Running" : "Run Workflow"}
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-5">
        {errors.length > 0 && (
          <div className="mb-4 space-y-2">
            {errors.map((error, index) => (
              <div
                key={index}
                className={`rounded-lg border p-3 ${
                  error.type === "error"
                    ? "border-rose-200 bg-rose-50 text-rose-900"
                    : "border-amber-200 bg-amber-50 text-amber-900"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-current" />
                  <div>
                    <span className="block text-sm font-semibold">
                      {error.type === "error" ? "Error" : "Warning"}
                    </span>
                    <span className="text-sm">{error.message}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {steps.length > 0 && (
          <div className="space-y-2">
            {steps.map((step, index) => (
              <div
                key={step.nodeId}
                className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">
                  {index + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-slate-950">{step.title}</div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-600">{step.nodeType}</span>
                    <span>{new Date(step.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ${getStatusColor(step.status)}`}>
                  {step.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {steps.length === 0 && errors.length === 0 && (
          <div className="flex h-full items-center justify-center text-center">
            <div>
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5v14" />
                </svg>
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800">
                {nodes.length === 0 ? "Add nodes to begin testing" : "Ready to test"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {nodes.length === 0
                  ? "Build a workflow before running a simulation."
                  : "Run the workflow to inspect execution order."}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
