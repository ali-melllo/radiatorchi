export type Stage = { id: string; yaw: number; pitch: number; roll: number; zoom: number };
export const STAGES: Stage[] = [
  { id: "body", yaw: -0.6, pitch: 0.28, roll: 0, zoom: 1 },
  { id: "engine", yaw: -1.15, pitch: 0.55, roll: 0.07, zoom: 0.82 },
  { id: "cooling", yaw: -1.55, pitch: 0.2, roll: -0.08, zoom: 0.78 },
  { id: "filters", yaw: -2.1, pitch: 0.7, roll: 0.06, zoom: 0.82 },
  { id: "electrical", yaw: -0.55, pitch: 0.9, roll: -0.05, zoom: 0.85 },
  { id: "transmission", yaw: 0.35, pitch: -0.12, roll: 0.09, zoom: 0.85 },
  { id: "brakes", yaw: 0, pitch: 0.1, roll: -0.1, zoom: 0.9 },
  { id: "suspension", yaw: 0.85, pitch: 0.3, roll: 0.08, zoom: 0.88 },
];

