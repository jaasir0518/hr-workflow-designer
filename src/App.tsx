import { useEffect } from "react";
import { ReactFlowProvider } from "reactflow";
import { Sidebar } from "./components/Sidebar/Sidebar";
import { WorkflowCanvas } from "./components/Canvas/WorkflowCanvas";
import { NodeFormPanel } from "./components/Forms/NodeFormPanel";
import { SimulationPanel } from "./components/Simulation/SimulationPanel";
import { useWorkflowStore } from "./hooks/useWorkflowStore";
import { getAutomations } from "./services/api";
import { createWorkflowNode } from "./utils/nodeFactory";
import type { NodeType } from "./types/workflow.types";

function App() {
  const { addNode, selectedNode, nodes, edges, automations, setAutomations } =
    useWorkflowStore();

  useEffect(() => {
    getAutomations().then(setAutomations);
  }, [setAutomations]);

  const handleAddNode = (type: NodeType) => {
    const column = nodes.length % 4;
    const row = Math.floor(nodes.length / 4);
    const position = {
      x: 120 + column * 260,
      y: 90 + row * 180,
    };

    addNode(createWorkflowNode(type, position));
  };

  const handleExportWorkflow = () => {
    const workflow = {
      exportedAt: new Date().toISOString(),
      nodes,
      edges,
    };
    const blob = new Blob([JSON.stringify(workflow, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "hr-workflow.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ReactFlowProvider>
      <div className="app-shell flex min-h-screen flex-col bg-slate-100 text-slate-950">
        <header className="app-header border-b border-slate-200/80 bg-white/95 px-4 py-3 shadow-sm backdrop-blur md:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white shadow-sm">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h4v4H7zM13 7h4v4h-4zM7 13h4v4H7zM13 13h4v4h-4z" />
                </svg>
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-xl font-semibold tracking-tight text-slate-950 md:text-2xl">
                  HR Workflow Builder
                </h1>
                <p className="text-sm text-slate-500">
                  Build, connect, configure, and test employee process flows.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="header-stat">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
                <span className="font-semibold text-slate-950">{nodes.length}</span>
                <span className="text-slate-500">nodes</span>
              </div>
              <div className="header-stat">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                <span className="font-semibold text-slate-950">{edges.length}</span>
                <span className="text-slate-500">links</span>
              </div>
              <button
                onClick={handleExportWorkflow}
                className="btn-primary"
                type="button"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                </svg>
                Export JSON
              </button>
            </div>
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
          <Sidebar onAddNode={handleAddNode} />

          <section className="flex min-h-[620px] min-w-0 flex-1 flex-col overflow-hidden">
            <WorkflowCanvas />
            <SimulationPanel nodes={nodes} edges={edges} />
          </section>

          {selectedNode && (
            <NodeFormPanel node={selectedNode} automations={automations} />
          )}
        </main>
      </div>
    </ReactFlowProvider>
  );
}

export default App;
