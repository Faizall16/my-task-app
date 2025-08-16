export interface Task {
  id: string;
  title: string;
  description?: string;
  status: "TO_DO" | "IN_PROGRESS" | "DONE";
  createdAt: Date;
  updatedAt: Date;
}

export type TaskStatus = Task["status"];

export interface TaskFilters {
  status?: TaskStatus;
  search?: string;
}
