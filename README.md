# HR Workflow Designer

A visual workflow builder for HR processes built with React, TypeScript, and React Flow.

## Overview

This application allows HR administrators to visually design, configure, and test internal workflows such as onboarding, leave approval, and document verification. It demonstrates:

- Deep knowledge of React and React Flow
- Modular, scalable front-end architecture
- Service integration with optional backend endpoints
- Configurable nodes with custom edit forms
- Workflow simulation and validation

## Features

### 1. Workflow Canvas
- Drag-and-drop and click-to-add interface for building workflows
- Five node types: Start, Task, Approval, Automation, End
- Visual connections between nodes
- Node selection and deletion
- Mini-map and zoom controls
- Graph-aware validation for missing connections, cycles, and Start/End placement
- Export workflow as JSON

### 2. Node Configuration
Each node type has a dedicated configuration form:
- **Start Node**: Title and optional metadata
- **Task Node**: Title, description, assignee, due date, custom fields
- **Approval Node**: Title, approver role, auto-approve threshold
- **Automation Node**: Title, action selection (from API), dynamic parameters
- **End Node**: End message, summary flag

### 3. Service Layer
- Loads automation actions from `VITE_API_BASE_URL` when a backend is configured
- Falls back to a browser-persisted automation catalog for standalone use
- Simulates workflows from the actual graph structure and automation configuration

### 4. Workflow Simulation
- Validates workflow structure (start/end nodes, connections, cycles)
- Simulates step-by-step execution from the Start node through connected edges
- Displays execution log with timestamps
- Shows validation errors and warnings

## Architecture

### Folder Structure
```
src/
├── components/
│   ├── Canvas/          # React Flow canvas
│   ├── Nodes/           # Custom node components
│   ├── Sidebar/         # Node palette
│   ├── Forms/           # Node configuration forms
│   └── Simulation/      # Workflow testing panel
├── hooks/
│   └── useWorkflowStore.ts  # Zustand state management
├── services/
│   └── api.ts           # Service layer for automations and simulation
├── types/
│   └── workflow.types.ts    # TypeScript definitions
├── utils/
│   └── validation.ts    # Workflow validation logic
└── App.tsx              # Main application
```

### Key Design Decisions

1. **State Management**: Zustand for global state (nodes, edges, selections)
2. **Type Safety**: Comprehensive TypeScript types for all node data
3. **Separation of Concerns**: Clear boundaries between canvas, forms, and API logic
4. **Reusable Components**: Custom node system that's easily extensible
5. **Dynamic Forms**: Automation node parameters adapt based on selected action

### Technology Stack
- **React 19** with TypeScript
- **React Flow** for workflow canvas
- **Zustand** for state management
- **Tailwind CSS** for styling
- **Vite** for build tooling

## Installation & Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Usage

1. **Add Nodes**: Drag nodes from the left sidebar onto the canvas, or click a node type to add it quickly
2. **Connect Nodes**: Drag from a node's bottom handle to another node's top handle
3. **Configure Nodes**: Click a node to open its configuration panel on the right
4. **Test Workflow**: Click "Run Workflow" to validate and simulate execution
5. **Delete Nodes**: Select a node and click "Delete Node" in the configuration panel

## Validation Rules

The workflow validator checks for:
- At least one Start node
- At least one End node
- Start node cannot have incoming connections
- End node cannot have outgoing connections
- Intermediate nodes need incoming and outgoing connections
- Nodes must be reachable from Start
- No circular dependencies (cycles)
- Proper node connections

## What Was Completed

✅ Full workflow canvas with React Flow
✅ All five node types with custom styling
✅ Node configuration forms with dynamic automation fields and key-value editors
✅ Service layer with automations and simulation
✅ Workflow validation and graph-ordered simulation panel
✅ JSON export for workflow handoff/debugging
✅ Clean, modular architecture
✅ TypeScript type safety throughout
✅ Responsive UI with Tailwind CSS

## Future Enhancements

Given more time, I would add:
- Export/Import workflow as JSON
- Undo/Redo functionality
- Node templates for common workflows
- Auto-layout algorithm
- Visual validation error indicators on nodes
- Backend persistence
- Real-time collaboration features
- Advanced node types (conditional, loop, parallel)

## Design Choices & Trade-offs

1. **Zustand over Redux**: Simpler API, less boilerplate, sufficient for this scope
2. **Browser service fallback**: Works without a backend while still supporting `VITE_API_BASE_URL`
3. **Inline validation**: Real-time feedback vs. validation only on simulation
4. **Single custom node component**: Unified styling vs. separate components per type
5. **Tailwind CSS**: Rapid development vs. custom CSS architecture

## Time Breakdown

- Setup & Architecture: 30 minutes
- Core Canvas & Nodes: 1 hour
- Configuration Forms: 1.5 hours
- API & Simulation: 45 minutes
- Validation Logic: 30 minutes
- Styling & Polish: 45 minutes

**Total: ~5 hours**

## Author

Built as a case study for Tredence Analytics Full Stack Engineering Internship.
