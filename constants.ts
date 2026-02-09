import { BoundingBox, ThoughtStep, AgentState } from './types';

export const MOCK_SCREENSHOT_URL = "https://picsum.photos/1920/1080"; 

export const INITIAL_SOM_NODES: BoundingBox[] = [
  { id: 1, label: "File Menu", x: 20, y: 10, w: 60, h: 30, type: 'BUTTON' },
  { id: 2, label: "Edit Menu", x: 90, y: 10, w: 60, h: 30, type: 'BUTTON' },
  { id: 3, label: "View Menu", x: 160, y: 10, w: 60, h: 30, type: 'BUTTON' },
  { id: 4, label: "Search Bar", x: 400, y: 100, w: 600, h: 45, type: 'INPUT' },
  { id: 5, label: "Submit Search", x: 1020, y: 100, w: 100, h: 45, type: 'BUTTON' },
  { id: 6, label: "Results Panel", x: 400, y: 160, w: 720, h: 500, type: 'TEXT' },
  { id: 7, label: "Delete File", x: 1000, y: 700, w: 120, h: 40, type: 'BUTTON' }, // High Risk Trigger
];

export const INITIAL_LOGS: ThoughtStep[] = [
  {
    id: 'init-1',
    timestamp: Date.now() - 5000,
    type: 'SUCCESS',
    content: 'System initialized. AX Tree connected via pywinauto. Vision Fusion active.',
    signatureHash: 'sha256:e3b0c442...'
  },
  {
    id: 'init-2',
    timestamp: Date.now() - 4000,
    type: 'REASONING',
    content: 'SessionState initialized. Waiting for user command.',
  }
];
