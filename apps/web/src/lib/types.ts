export type MilestoneStatus = "planned" | "in-progress" | "done";

export interface Milestone {
  id: string;
  title: string;
  description: string;
  status: MilestoneStatus;
  tasks: string[];
}

export interface StudioModule {
  id: string;
  label: string;
  summary: string;
  focus: string[];
}

