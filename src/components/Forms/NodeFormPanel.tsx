import type { Node } from "reactflow";
import type { AutomationAction, WorkflowNodeData } from "../../types/workflow.types";
import { useWorkflowStore } from "../../hooks/useWorkflowStore";

interface NodeFormPanelProps {
  node: Node<WorkflowNodeData>;
  automations: AutomationAction[];
}

interface KeyValueEditorProps {
  label: string;
  values: Record<string, string>;
  onChange: (values: Record<string, string>) => void;
}

const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-200";

const fieldLabelClass = "mb-2 block text-sm font-medium text-slate-700";

const KeyValueEditor = ({ label, values, onChange }: KeyValueEditorProps) => {
  const entries = Object.entries(values);

  const updateEntry = (index: number, nextKey: string, nextValue: string) => {
    const nextEntries = entries.map(([key, value], entryIndex) =>
      entryIndex === index ? [nextKey, nextValue] : [key, value],
    );
    onChange(Object.fromEntries(nextEntries.filter(([key]) => key.trim() !== "")));
  };

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-semibold text-slate-900">{label}</label>
        <button
          type="button"
          onClick={() => onChange({ ...values, [`key_${entries.length + 1}`]: "" })}
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
        >
          Add field
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="text-xs text-slate-500">No fields added yet.</p>
      ) : (
        entries.map(([key, value], index) => (
          <div key={`${key}-${index}`} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input
              className={fieldClass}
              value={key}
              placeholder="key"
              onChange={(event) => updateEntry(index, event.target.value, value)}
            />
            <input
              className={fieldClass}
              value={value}
              placeholder="value"
              onChange={(event) => updateEntry(index, key, event.target.value)}
            />
            <button
              type="button"
              aria-label={`Remove ${key || "field"}`}
              onClick={() => onChange(Object.fromEntries(entries.filter((_, entryIndex) => entryIndex !== index)))}
              className="h-11 w-11 rounded-lg border border-rose-200 bg-white text-rose-600 shadow-sm hover:bg-rose-50"
            >
              <svg className="mx-auto h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export const NodeFormPanel = ({ node, automations }: NodeFormPanelProps) => {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData);
  const deleteNode = useWorkflowStore((state) => state.deleteNode);
  const selectNode = useWorkflowStore((state) => state.selectNode);

  const formData = node.data;

  const updateForm = (nextData: WorkflowNodeData) => {
    updateNodeData(node.id, nextData);
  };

  const handleDelete = () => {
    deleteNode(node.id);
    selectNode(null);
  };

  const renderFormFields = () => {
    switch (formData.type) {
      case "start":
        return (
          <>
            <div>
              <label className={fieldLabelClass}>Start title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(event) => updateForm({ ...formData, title: event.target.value })}
                className={fieldClass}
                placeholder="Start workflow"
              />
            </div>
            <KeyValueEditor
              label="Metadata"
              values={formData.metadata ?? {}}
              onChange={(metadata) => updateForm({ ...formData, metadata })}
            />
          </>
        );

      case "task":
        return (
          <>
            <div>
              <label className={fieldLabelClass}>
                Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(event) => updateForm({ ...formData, title: event.target.value })}
                className={fieldClass}
                placeholder="e.g., Collect Documents"
                required
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Description</label>
              <textarea
                value={formData.description ?? ""}
                onChange={(event) => updateForm({ ...formData, description: event.target.value })}
                className={`${fieldClass} resize-none`}
                rows={3}
                placeholder="Describe the human task"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Assignee</label>
              <input
                type="text"
                value={formData.assignee ?? ""}
                onChange={(event) => updateForm({ ...formData, assignee: event.target.value })}
                className={fieldClass}
                placeholder="HR Team"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Due Date</label>
              <input
                type="date"
                value={formData.dueDate ?? ""}
                onChange={(event) => updateForm({ ...formData, dueDate: event.target.value })}
                className={fieldClass}
              />
            </div>
            <KeyValueEditor
              label="Custom fields"
              values={formData.customFields ?? {}}
              onChange={(customFields) => updateForm({ ...formData, customFields })}
            />
          </>
        );

      case "approval":
        return (
          <>
            <div>
              <label className={fieldLabelClass}>Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(event) => updateForm({ ...formData, title: event.target.value })}
                className={fieldClass}
                placeholder="e.g., Manager Approval"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Approver Role</label>
              <select
                value={formData.approverRole}
                onChange={(event) => updateForm({ ...formData, approverRole: event.target.value })}
                className={fieldClass}
              >
                <option value="">Select role</option>
                <option value="Manager">Manager</option>
                <option value="HRBP">HRBP</option>
                <option value="Director">Director</option>
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>Auto-approve Threshold</label>
              <input
                type="number"
                min={0}
                value={formData.autoApproveThreshold ?? 0}
                onChange={(event) =>
                  updateForm({ ...formData, autoApproveThreshold: Number(event.target.value) })
                }
                className={fieldClass}
                placeholder="0"
              />
            </div>
          </>
        );

      case "automation": {
        const selectedAction = automations.find((action) => action.id === formData.actionId);

        return (
          <>
            <div>
              <label className={fieldLabelClass}>Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(event) => updateForm({ ...formData, title: event.target.value })}
                className={fieldClass}
                placeholder="e.g., Send Email Notification"
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Action</label>
              <select
                value={formData.actionId ?? ""}
                onChange={(event) => {
                  const action = automations.find((item) => item.id === event.target.value);
                  const parameters = Object.fromEntries((action?.params ?? []).map((param) => [param, ""]));
                  updateForm({ ...formData, actionId: event.target.value, parameters });
                }}
                className={fieldClass}
              >
                <option value="">Select action</option>
                {automations.map((action) => (
                  <option key={action.id} value={action.id}>
                    {action.label}
                  </option>
                ))}
              </select>
            </div>
            {selectedAction && (
              <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <label className="block text-sm font-semibold text-slate-900">Action parameters</label>
                {selectedAction.params.map((param) => (
                  <input
                    key={param}
                    type="text"
                    placeholder={param}
                    value={formData.parameters?.[param] ?? ""}
                    onChange={(event) =>
                      updateForm({
                        ...formData,
                        parameters: {
                          ...formData.parameters,
                          [param]: event.target.value,
                        },
                      })
                    }
                    className={fieldClass}
                  />
                ))}
              </div>
            )}
          </>
        );
      }

      case "end":
        return (
          <>
            <div>
              <label className={fieldLabelClass}>End Message</label>
              <input
                type="text"
                value={formData.endMessage}
                onChange={(event) => updateForm({ ...formData, endMessage: event.target.value })}
                className={fieldClass}
                placeholder="Workflow completed successfully"
              />
            </div>
            <label className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={formData.showSummary ?? false}
                onChange={(event) => updateForm({ ...formData, showSummary: event.target.checked })}
                className="h-5 w-5 rounded border-slate-300 text-slate-900 focus:ring-4 focus:ring-slate-200"
              />
              Summary flag
            </label>
          </>
        );
    }
  };

  const nodeTypeLabels: Record<WorkflowNodeData["type"], string> = {
    start: "Start Node",
    task: "Task Node",
    approval: "Approval Node",
    automation: "Automated Step Node",
    end: "End Node",
  };

  return (
    <aside className="panel-right flex w-full shrink-0 flex-col border-t border-slate-200 bg-white shadow-sm lg:w-96 lg:border-l lg:border-t-0">
      <div className="border-b border-slate-200 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-950">{nodeTypeLabels[formData.type]}</h2>
            <p className="text-xs text-slate-500">Configure selected workflow step.</p>
          </div>
          <button
            onClick={() => selectNode(null)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            title="Close panel"
            type="button"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-5">{renderFormFields()}</div>

      <div className="space-y-3 border-t border-slate-200 bg-slate-50 p-5">
        <button
          onClick={handleDelete}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
          type="button"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0 1 16.138 21H7.862a2 2 0 0 1-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v3M4 7h16" />
          </svg>
          Delete Node
        </button>
        <button
          onClick={() => selectNode(null)}
          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          type="button"
        >
          Close
        </button>
      </div>
    </aside>
  );
};
